const { Router } = require('express');
const { auth } = require('../middleware/auth');
const { PrismaClient, Role } = require('@prisma/client');
const prisma = new PrismaClient();

console.log('Productor router loaded'); // Added console.log

const router = Router();

router.get('/puntos-de-venta', auth([Role.PRODUCTOR]), async (req, res) => {
  const puntosDeVenta = await prisma.puntoDeVenta.findMany({
    where: {
      estado: 'APROBADO',
    },
  });
  console.log('Puntos de Venta sent to frontend:', puntosDeVenta.map(p => p.id));
  res.json(puntosDeVenta);
});

router.post('/puntos-de-venta', auth([Role.PRODUCTOR]), async (req, res) => {
  const { nombre, direccion, cuit, latitud, longitud } = req.body;
  try {
    const puntoDeVenta = await prisma.puntoDeVenta.create({
      data: {
        nombre,
        direccion,
        cuit,
        latitud,
        longitud,
        creadoPorId: req.user.id,
      },
    });
    res.status(201).json(puntoDeVenta);
  } catch (error) {
    console.error('Error creating PuntoDeVenta:', error);
    if (error.code === 'P2002') { // Unique constraint violation
      return res.status(400).json({ message: 'Ya existe un Punto de Venta con ese nombre.' });
    }
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

router.post('/lotes', auth([Role.PRODUCTOR]), async (req, res) => {
  const { puntoDeCompraId, envases } = req.body;

  

  try {
    // Validate puntoDeCompraId
    const puntoDeVenta = await prisma.puntoDeVenta.findUnique({
      where: {
        id: parseInt(puntoDeCompraId),
      },
    });

    if (!puntoDeVenta) {
      return res.status(404).json({ message: 'Punto de Compra no encontrado.' });
    }

    // Validate productorId
    const productor = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
    });

    if (!productor) {
      return res.status(404).json({ message: 'Productor no encontrado.' });
    }

    // Validate envases' productoId
    for (const envase of envases) {
      
      const producto = await prisma.producto.findUnique({
        where: {
          id: envase.productoId,
        },
      });
      if (!producto) {
        return res.status(404).json({ message: `Producto con ID ${envase.productoId} no encontrado.` });
      }
    }

    const lote = await prisma.lote.create({
      data: {
        productorId: req.user.id,
        puntoDeCompraId: parseInt(puntoDeCompraId),
        envases: {
          create: envases.map((envase) => ({
            productoId: envase.productoId,
            cantidad: envase.cantidad,
            loteNumero: envase.loteNumero,
          })),
        },
      },
      include: {
        envases: true,
      },
    });

    res.status(201).json(lote);
  } catch (error) {
    console.error('Error creating lote:', error);
    // The P2003 error should now be caught by the explicit check above,
    // but keeping it for other potential foreign key violations if any.
    if (error.code === 'P2003') {
      return res.status(400).json({ message: 'Error de clave foránea. Asegúrate de que todos los IDs relacionados existan.' });
    }
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

router.post('/lotes/:id/token', auth([Role.PRODUCTOR]), async (req, res) => {
  const { id } = req.params;
  const lote = await prisma.lote.findFirst({
    where: {
      id: parseInt(id),
      productorId: req.user.id,
    },
  });

  if (!lote) {
    return res.status(404).json({ message: 'Lote not found' });
  }

  const token = Math.random().toString(36).substring(2, 8).toUpperCase();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24);

  const tokenRecord = await prisma.token.create({
    data: {
      token,
      loteId: lote.id,
      expiresAt,
    },
  });

  res.json(tokenRecord);
});

router.get('/productos', auth([Role.PRODUCTOR]), async (req, res) => {
  try {
    const productos = await prisma.producto.findMany();
    res.json(productos);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener productos.' });
  }
});

router.get('/lotes', auth([Role.PRODUCTOR]), async (req, res) => {
  const lotes = await prisma.lote.findMany({
    where: {
      productorId: req.user.id,
    },
    include: {
      envases: {
        include: {
          producto: true,
        },
      },
      puntoDeCompra: true,
      token: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
  res.json(lotes);
});

module.exports = router;

//### GESTIÓN DE DESCUENTOS DE PRODUCTOR ###

router.get('/descuentos', auth([Role.PRODUCTOR]), async (req, res) => {
  try {
    const descuentos = await prisma.descuentoObtenido.findMany({
      where: {
        productorId: req.user.id,
        estado: 'DISPONIBLE',
      },
      include: {
        config: {
          include: {
            producto: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.json(descuentos);
  } catch (error) {
    console.error('Error fetching descuentos:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener descuentos.' });
  }
});

router.post('/descuentos/generar-token', auth([Role.PRODUCTOR]), async (req, res) => {
  const { descuentoIds } = req.body; // Array of DescuentoObtenido IDs

  if (!descuentoIds || !Array.isArray(descuentoIds) || descuentoIds.length === 0) {
    return res.status(400).json({ message: 'Debe seleccionar al menos un descuento.' });
  }

  try {
    const token = Math.random().toString(36).substring(2, 8).toUpperCase();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // Token válido por 24 horas

    const canje = await prisma.canje.create({
      data: {
        productorId: req.user.id,
        token,
        expiresAt,
        estado: 'PENDIENTE',
        descuentos: {
          connect: descuentoIds.map(id => ({ id: parseInt(id) }))
        }
      },
      include: {
        descuentos: true,
      }
    });

    res.status(201).json(canje);
  } catch (error) {
    console.error('Error al generar el token de canje:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

