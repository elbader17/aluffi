const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/auth');
const productorRouter = require('./routes/productor');
const operadorRouter = require('./routes/operador');
const adminRouter = require('./routes/admin');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/productor', productorRouter);
app.use('/api/operador', operadorRouter);
app.use('/api/admin', adminRouter);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});