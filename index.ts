import { AddressInfo } from 'net';
import app from './app';
import dbMongo from './src/db/dbconnect';

dbMongo()
  .then(() => console.log('Conectado a la base'))
  .catch((err: unknown) => console.error('Error al conectar a la base', err));

const server = app.listen(process.env.PORT || 3001, () => {
  const { port } = server.address() as AddressInfo;
  console.log('App now running on port', port);
});
