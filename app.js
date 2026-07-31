require('dotenv').config();
const express = require('express');
const app = express();
app.use(express.json());

const authRoutes = require('./routes/authRoutes');
app.use('/api/auth',authRoutes);

const templateRoutes = require('./routes/templateRoutes');
app.use('/api/templates', templateRoutes);

const documentRoutes = require('./routes/documentRoutes');
app.use('/api/documents', documentRoutes);

const sectionRoutes = require('./routes/sectionRoutes');
app.use('/api/sections', sectionRoutes);

const itemRoutes = require('./routes/itemRoutes');
app.use('/api/items', itemRoutes);

const versionRoutes = require('./routes/versionRoutes');
app.use('/api/versions', versionRoutes);

const applicationRoutes = require('./routes/applicationRoutes');
const shareRoutes = require('./routes/shareRoutes');
const exportRoutes = require('./routes/exportRoutes');

app.use('/api/applications', applicationRoutes);
app.use('/api/shares', shareRoutes);
app.use('/api/exports', exportRoutes);

const db = require('./models');
console.log('loaded models:', Object.keys(db));

async function testConnection() {
  try {
    await db.sequelize.authenticate();
    console.log('Database connected');
  } 
  catch (err) {
    console.log('Database connection failed:', err);
  }
}

testConnection();

app.get('/',(req,res)=>{
    res.send('ResumeFlow MySql API is running');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT,() => {
   console.log(`server running on port ${PORT}`);
});