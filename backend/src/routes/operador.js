const { Router } = require('express');
const { auth } = require('../middleware/auth');
const { PrismaClient, Role } = require('@prisma/client');
const prisma = new PrismaClient();

const router = Router();

// Buscar un lote por token
router.get('/lotes/token/:token', auth([Role.OPERADOR, Role.ADMIN]), async (req, res) => {
  const { token } = req.params;

  const tokenRecord = await prisma.token.findUnique({
    where: {
      token,
    },
    include: {
      lote: {
        include: {
          envases: {
            include: {
              producto: true,
            },
          },
          productor: {
            select: {
              name: true,
              email: true,
            },
          },
          puntoDeCompra: true,
        },
      },
    },
  });

  if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
    return res.status(404).json({ message: 'Token no encontrado o ha expirado' });
  }

  res.json(tokenRecord.lote);
});

// Actualizar cantidades corregidas de un lote
router.put('/lotes/:id', auth([Role.OPERADOR, Role.ADMIN]), async (req, res) => {
  const { id } = req.params;
  const { envases } = req.body;

  try {
    const updatePromises = envases.map(envase =>
      prisma.envase.update({
        where: { id: envase.id },
        data: { 
          cantidadCorregida: parseInt(envase.cantidadCorregida, 10),
          loteNumero: envase.loteNumero
        },
      })
    );
    await prisma.$transaction(updatePromises);

    const lote = await prisma.lote.findUnique({
      where: { id: parseInt(id) },
      include: { envases: { include: { producto: true } } },
    });

    res.json(lote);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar el lote' });
  }
});

// Aprobar un lote y generar descuentos
router.post('/lotes/:id/aprobar', auth([Role.OPERADOR, Role.ADMIN]), async (req, res) => {
  const { id } = req.params;

  try {
    const loteAprobado = await prisma.$transaction(async (prisma) => {
      const lote = await prisma.lote.update({
        where: { id: parseInt(id) },
        data: { estado: 'APROBADO' },
        include: { envases: { include: { producto: true } } },
      });

      if (!lote) {
        throw new Error('Lote no encontrado.');
      }

      // Buscar todas las configuraciones de descuento activas
      const configs = await prisma.descuentoConfig.findMany({
        where: { activo: true },
      });
      const configsMap = new Map(configs.map(c => [c.productoId, c]));

      const descuentosParaCrear = [];
      for (const envase of lote.envases) {
        const config = configsMap.get(envase.productoId);
        const cantidad = envase.cantidadCorregida ?? envase.cantidad;
        
        if (config && cantidad > 0) {
          for (let i = 0; i < cantidad; i++) {
            descuentosParaCrear.push({
              productorId: lote.productorId,
              configId: config.id,
              loteDeOrigenId: lote.id,
              estado: 'DISPONIBLE',
            });
          }
        }
      }

      if (descuentosParaCrear.length > 0) {
        await prisma.descuentoObtenido.createMany({
          data: descuentosParaCrear,
        });
      }

      return lote;
    });

    res.json({ message: 'Lote aprobado y descuentos generados exitosamente', lote: loteAprobado });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al aprobar el lote', error: error.message });
  }
});

// Rechazar un lote
router.post('/lotes/:id/rechazar', auth([Role.OPERADOR, Role.ADMIN]), async (req, res) => {
  const { id } = req.params;

  try {
    const lote = await prisma.lote.update({
      where: {
        id: parseInt(id),
      },
      data: {
        estado: 'RECHAZADO',
      },
    });
    res.json({ message: 'Lote rechazado exitosamente', lote });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al rechazar el lote' });
  }
});

module.exports = router;

//### GESTIÓN DE CANJE DE DESCUENTOS ###

router.get('/canje/token/:token', auth([Role.OPERADOR, Role.ADMIN]), async (req, res) => {
  const { token } = req.params;

  try {
    const canje = await prisma.canje.findFirst({
      where: {
        token: token,
        estado: 'PENDIENTE',
        expiresAt: { gt: new Date() },
      },
      include: {
        productor: { select: { name: true, email: true } },
        descuentos: {
          include: {
            config: { include: { producto: true } },
          },
        },
      },
    });

    if (!canje) {
      return res.status(404).json({ message: 'Token de canje no válido, expirado o ya utilizado.' });
    }

    res.json(canje);
  } catch (error) {
    console.error('Error al buscar el token de canje:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

router.post('/canje/:id/confirmar', auth([Role.OPERADOR, Role.ADMIN]), async (req, res) => {
  const { id } = req.params;
  const { idsExcluidos } = req.body; // Array of DescuentoObtenido IDs to exclude

  try {
    const canjeConfirmado = await prisma.$transaction(async (prisma) => {
      const canje = await prisma.canje.findUnique({ where: { id: parseInt(id) } });
      if (!canje || canje.estado !== 'PENDIENTE') {
        throw new Error('Canje no válido o ya fue procesado.');
      }

      // Marcar descuentos como CANJEADO
      await prisma.descuentoObtenido.updateMany({
        where: {
          canjeId: parseInt(id),
          NOT: {
            id: { in: idsExcluidos ? idsExcluidos.map(id => parseInt(id)) : [] },
          },
        },
        data: { estado: 'CANJEADO' },
      });

      // Marcar descuentos excluidos como DISPONIBLE de nuevo (desvincularlos del canje)
      if (idsExcluidos && idsExcluidos.length > 0) {
        await prisma.descuentoObtenido.updateMany({
          where: {
            id: { in: idsExcluidos.map(id => parseInt(id)) },
          },
          data: { canjeId: null }, // Desvincular del canje actual
        });
      }

      // Marcar el canje como COMPLETADO
      const updatedCanje = await prisma.canje.update({
        where: { id: parseInt(id) },
        data: { estado: 'COMPLETADO' },
      });

      return updatedCanje;
    });

    res.json({ message: 'Canje confirmado exitosamente.', canje: canjeConfirmado });

  } catch (error) {
    console.error('Error al confirmar el canje:', error);
    res.status(500).json({ message: 'Error al confirmar el canje.', error: error.message });
  }
});

router.post('/canje/:id/cancelar', auth([Role.OPERADOR, Role.ADMIN]), async (req, res) => {
  const { id } = req.params;

  try {
    const canjeCancelado = await prisma.$transaction(async (prisma) => {
      const canje = await prisma.canje.findUnique({ where: { id: parseInt(id) } });
      if (!canje || canje.estado !== 'PENDIENTE') {
        throw new Error('Canje no válido o ya fue procesado.');
      }

      // Desvincular todos los descuentos del canje para que vuelvan a estar disponibles
      await prisma.descuentoObtenido.updateMany({
        where: { canjeId: parseInt(id) },
        data: { canjeId: null },
      });

      // Marcar el canje como CANCELADO
      const updatedCanje = await prisma.canje.update({
        where: { id: parseInt(id) },
        data: { estado: 'CANCELADO' },
      });

      return updatedCanje;
    });

    res.json({ message: 'Canje cancelado.', canje: canjeCancelado });

  } catch (error) {
    console.error('Error al cancelar el canje:', error);
    res.status(500).json({ message: 'Error al cancelar el canje.', error: error.message });
  }
});

