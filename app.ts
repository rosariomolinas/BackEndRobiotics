import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import path from 'path';

import allRoutes from './src/routes/index';


declare module 'express-session' {
  interface SessionData {
    sessuser: any;
    sessprofile: string;
  }
}

const app = express();
app.set('trust proxy', 1);

const esProduccion = process.env.NODE_ENV === 'production';

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000', 
  credentials: true,
}));

// app.use(session({
//   secret: process.env.SESSION_SECRET || 'secret-key',
//   resave: false,
//   saveUninitialized: false,
// }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: esProduccion,
    sameSite: esProduccion ? 'none' : 'lax',
  },
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/robiotics', allRoutes);
// app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/public', express.static(path.join(process.cwd(), 'public')));


export default app;