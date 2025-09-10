const { Router } = require('express');
const { auth } = require('../middleware/auth');
const { PrismaClient, Role, DescuentoTipo } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

const router = Router();

// Middleware to ensure only ADMIN can access
router.use(auth([Role.ADMIN]));

//### GESTIÓN DE UBICACIONES (PUNTOS DE VENTA) ###

router.get('/puntos-de-venta/pendientes', async (req, res) => {
  const puntosDeVenta = await prisma.puntoDeVenta.findMany({
    where: {
      estado: 'PENDIENTE',
    },
    include: {
      creadoPor: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });
  res.json(puntosDeVenta);
});

router.put('/puntos-de-venta/:id/aprobar', async (req, res) => {
  const { id } = req.params;
  try {
    const puntoDeVenta = await prisma.puntoDeVenta.update({
      where: {
        id: parseInt(id),
      },
      data: {
        estado: 'APROBADO',
      },
    });
    res.json(puntoDeVenta);
  } catch (error) {
    res.status(500).json({ message: 'Error al aprobar la ubicación.' });
  }
});

//### GESTIÓN DE USUARIOS ###

router.post('/usuarios', async (req, res) => {
  const { email, password, name, role } = req.body;

  if (!Object.values(Role).includes(role)) {
    return res.status(400).json({ message: 'Rol no válido.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
      },
    });
    // No devolver el password en la respuesta
    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'El correo electrónico ya está en uso.' });
    }
    res.status(500).json({ message: 'Error al crear el usuario.' });
  }
});

router.get('/usuarios', async (req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  });
  res.json(users);
});

//### GESTIÓN DE TIPOS DE ENVASE (PRODUCTOS) ###

router.post('/productos', async (req, res) => {
  const { nombre, descripcion } = req.body;
  try {
    const producto = await prisma.producto.create({
      data: {
        nombre,
        descripcion,
      },
    });
    res.status(201).json(producto);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'El nombre del producto ya existe.' });
    }
    res.status(500).json({ message: 'Error al crear el producto.' });
  }
});

router.get('/productos', async (req, res) => {
  const productos = await prisma.producto.findMany();
  res.json(productos);
});


//### FUNCIONALIDAD DE OPERADOR ###

// Buscar un lote por token
router.get('/lotes/token/:token', async (req, res) => {
  const { token } = req.params;

  const tokenRecord = await prisma.token.findUnique({
    where: { token },
    include: {
      lote: {
        include: {
          envases: { include: { producto: true } },
          productor: { select: { name: true, email: true } },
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
router.put('/lotes/:id', async (req, res) => {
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
    res.status(500).json({ message: 'Error al actualizar el lote' });
  }
});

// Aprobar un lote
// Aprobar un lote y generar descuentos
router.post('/lotes/:id/aprobar', async (req, res) => {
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
router.post('/lotes/:id/rechazar', async (req, res) => {
  const { id } = req.params;

  try {
    const lote = await prisma.lote.update({
      where: { id: parseInt(id) },
      data: { estado: 'RECHAZADO' },
    });
    res.json({ message: 'Lote rechazado exitosamente', lote });
  } catch (error) {
    res.status(500).json({ message: 'Error al rechazar el lote' });
  }
});

module.exports = router;

//### GESTIÓN DE CONFIGURACIÓN DE DESCUENTOS ###

router.post('/descuentos-config', async (req, res) => {
  const { productoId, tipo, monto, activo } = req.body;

  if (!Object.values(DescuentoTipo).includes(tipo)) {
    return res.status(400).json({ message: 'Tipo de descuento no válido.' });
  }

  try {
    const config = await prisma.descuentoConfig.create({
      data: {
        productoId: parseInt(productoId),
        tipo,
        monto: parseFloat(monto),
        activo,
      },
    });
    res.status(201).json(config);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Ya existe una configuración de descuento para este producto.' });
    }
    res.status(500).json({ message: 'Error al crear la configuración de descuento.', error: error.message });
  }
});

router.get('/descuentos-config', async (req, res) => {
  try {
    const configs = await prisma.descuentoConfig.findMany({
      include: { producto: true },
    });
    res.json(configs);
  } catch (error) {
     res.status(500).json({ message: 'Error al obtener las configuraciones de descuento.', error: error.message });
  }
});

router.put('/descuentos-config/:id', async (req, res) => {
  const { id } = req.params;
  const { tipo, monto, activo } = req.body;

  if (tipo && !Object.values(DescuentoTipo).includes(tipo)) {
    return res.status(400).json({ message: 'Tipo de descuento no válido.' });
  }

  try {
    const config = await prisma.descuentoConfig.update({
      where: { id: parseInt(id) },
      data: {
        tipo,
        monto: monto ? parseFloat(monto) : undefined,
        activo,
      },
    });
    res.json(config);
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar la configuración de descuento.', error: error.message });
  }
});

router.delete('/descuentos-config/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.descuentoConfig.delete({ where: { id: parseInt(id) } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar la configuración de descuento.', error: error.message });
  }
});

