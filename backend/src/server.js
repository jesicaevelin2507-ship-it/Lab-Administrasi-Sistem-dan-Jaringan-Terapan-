const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const jwt = require('jsonwebtoken');

dotenv.config();

const { sequelize, User, Role } = require('./models');
const typeDefs = require('./graphql/typeDefs');
const resolvers = require('./graphql/resolvers');
const apiRoutes = require('./routes/api');
const { JWT_SECRET } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// REST Routes
app.use('/api', apiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Daloka Travel Agent API',
    timestamp: new Date().toISOString()
  });
});

app.get('/', (req, res) => {
  res.json({
    message: 'Selamat datang di API Sistem Informasi Manajemen Travel Agent Daloka.',
    graphqlEndpoint: '/graphql',
    apiDocumentation: '/api/public/packages'
  });
});

// Setup Apollo Server
async function startServer() {
  const apolloServer = new ApolloServer({
    typeDefs,
    resolvers,
    formatError: (error) => {
      console.error('GraphQL Error:', error.message);
      return {
        message: error.message,
        path: error.path
      };
    }
  });

  await apolloServer.start();

  // Attach Apollo GraphQL middleware with Auth context
  app.use(
    '/graphql',
    expressMiddleware(apolloServer, {
      context: async ({ req }) => {
        const authHeader = req.headers.authorization || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
        let user = null;

        if (token) {
          try {
            const decoded = jwt.verify(token, JWT_SECRET);
            user = await User.findByPk(decoded.id, {
              include: [{ model: Role, as: 'role' }]
            });
          } catch (err) {
            // invalid token, user remains null
          }
        }

        return { user };
      }
    })
  );

  // Sync DB and Listen
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL Database connected successfully via Sequelize.');

    // sync models without altering existing data if already present
    await sequelize.sync();
    console.log('✅ Sequelize models synchronized.');

    app.listen(PORT, () => {
      console.log(`🚀 Daloka Travel Backend Server is running on http://localhost:${PORT}`);
      console.log(`📡 GraphQL Endpoint available at http://localhost:${PORT}/graphql`);
      console.log(`🌐 Public REST API available at http://localhost:${PORT}/api/public/packages`);
    });
  } catch (error) {
    console.error('❌ Unable to connect to MySQL database:', error.message);
  }
}

startServer();

