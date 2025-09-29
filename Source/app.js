const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const connectDB = require('./config/db');
const redisClient = require('./config/redis');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
require('dotenv').config();

const userRoutes = require('./routes/userRoutes');
const accountRoutes = require('./routes/accountRoutes');
const destinationRoutes = require('./routes/destinationRoutes');
const logRoutes = require('./routes/logRoutes');
const incomingRoutes = require('./routes/incomingRoutes');
const errorHandler = require('./middlewares/errorHandler');
const Role = require('./models/Role');

const app = express();

app.use(cors());
app.use(bodyParser.json({ limit: '2mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// routes
app.use('/auth', userRoutes);
app.use('/accounts', accountRoutes);
app.use('/destinations', destinationRoutes);
app.use('/logs', logRoutes);
app.use('/', incomingRoutes);

// swagger
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// error handler
app.use(errorHandler);
console.log(1,process.env.PORT);
// start
const PORT = process.env.PORT || 2909 ;

(async () => {
  try {
    await connectDB();
    // ensure roles exist
    const adminExists = await Role.findOne({ role_name: 'Admin' });
    if (!adminExists) {
      await Role.create({ role_name: 'Admin' });
      await Role.create({ role_name: 'Normal user' });
      console.log('✅ Default roles created');
    }
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  } catch (err) {
    console.error('App start error', err);
    process.exit(1);
  }
})();
