import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();
const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    credentials: true
  }
});

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.get('/api/dishes', async (req, res) => {
  try {
    const dishes = await prisma.dish.findMany({
      orderBy: { createdAt: 'asc' }
    });
    res.json(dishes);
  } catch (error) {
    console.error('Error fetching dishes:', error);
    res.status(500).json({ error: 'Failed to fetch dishes' });
  }
});

app.patch('/api/dishes/:dishId/toggle', async (req, res) => {
  const { dishId } = req.params;
  
  try {
    const dish = await prisma.dish.findUnique({
      where: { dishId }
    });
    
    if (!dish) {
      return res.status(404).json({ error: 'Dish not found' });
    }
    
    const updatedDish = await prisma.dish.update({
      where: { dishId },
      data: { isPublished: !dish.isPublished }
    });
    
    console.log(`Dish toggled: ${updatedDish.dishName} | isPublished: ${updatedDish.isPublished}`);
    
    io.emit('dish-updated', updatedDish);
    
    res.json(updatedDish);
  } catch (error) {
    console.error('Error toggling dish status:', error);
    res.status(500).json({ error: 'Failed to toggle dish status' });
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Backend Server running on port ${PORT}`);
});
