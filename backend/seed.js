const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Create an admin user
  const adminPassword = 'adminpassword';
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: hashedAdminPassword,
      role: 'ADMIN',
    },
  });
  console.log('Admin user created:', adminUser);
  console.log('Admin credentials:');
  console.log('Email: admin@example.com');
  console.log('Password: adminpassword');

  // Create an operador user
  const operadorPassword = 'operadorpassword';
  const hashedOperadorPassword = await bcrypt.hash(operadorPassword, 10);
  const operadorUser = await prisma.user.upsert({
    where: { email: 'operador@example.com' },
    update: {},
    create: {
      email: 'operador@example.com',
      name: 'Operador User',
      password: hashedOperadorPassword,
      role: 'OPERADOR',
    },
  });
  console.log('Operador user created:', operadorUser);
  console.log('Operador credentials:');
  console.log('Email: operador@example.com');
  console.log('Password: operadorpassword');

  // Create a productor user
  const productorPassword = 'productorpassword';
  const hashedProductorPassword = await bcrypt.hash(productorPassword, 10);
  const productorUser = await prisma.user.upsert({
    where: { email: 'productor@example.com' },
    update: {},
    create: {
      email: 'productor@example.com',
      name: 'Productor User',
      password: hashedProductorPassword,
      role: 'PRODUCTOR',
    },
  });
  console.log('Productor user created:', productorUser);
  console.log('Productor credentials:');
  console.log('Email: productor@example.com');
  console.log('Password: productorpassword');


  // Create a default PuntoDeVenta
  const defaultPuntoDeVenta = await prisma.puntoDeVenta.upsert({
    where: { nombre: 'Punto de Venta Central' },
    update: {},
    create: {
      nombre: 'Punto de Venta Central',
      direccion: 'Calle Falsa 123',
      estado: 'APROBADO',
    },
  });
  console.log('Default Punto de Venta created:', defaultPuntoDeVenta);

  // Create some sample products
  const producto1 = await prisma.producto.upsert({
    where: { nombre: 'Producto A' },
    update: {},
    create: {
      nombre: 'Producto A',
      descripcion: 'Descripción del Producto A',
    },
  });
  console.log('Producto A created:', producto1);

  const producto2 = await prisma.producto.upsert({
    where: { nombre: 'Producto B' },
    update: {},
    create: {
      nombre: 'Producto B',
      descripcion: 'Descripción del Producto B',
    },
  });
  console.log('Producto B created:', producto2);

  const producto3 = await prisma.producto.upsert({
    where: { nombre: 'Producto C' },
    update: {},
    create: {
      nombre: 'Producto C',
      descripcion: 'Descripción del Producto C',
    },
  });
  console.log('Producto C created:', producto3);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });