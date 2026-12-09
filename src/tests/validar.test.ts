import request from 'supertest';
import app from '../../app';
import dbMongo from '../../src/db/dbconnect';


describe('GET /robiotics/usuarios/validar', () => {

  beforeAll(async () => {
    await dbMongo();  // ← esperás que conecte antes de correr los tests
  });

  afterAll(async () => {
    const mongoose = await import('mongoose');
    await mongoose.default.disconnect();  // ← cerrás la conexión al terminar
  });

  it('devuelve data:true cuando las credenciales son correctas', async () => {
    const res = await request(app)
      .get('/robiotics/usuarios/validar')
      .query({ user: 'luke', password: 'luk' });  // ← query, no send

    expect(res.status).toBe(200);
    expect(res.body.data).toBe(true);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.token).toHaveLength(40);
    expect(res.body.profile).toBe('user');
    expect(res.body.message).toBe('Usuario válido');
  });

  it('devuelve data:false cuando el usuario o clave son incorrectos', async () => {
    
    const res = await request(app)
      .get('/robiotics/usuarios/validar')
      .query({ user: 'john', password: 'mar' });  // ← query, no send

    expect(res.status).toBe(200);
    expect(res.body.data).toBe(false);
    expect(res.body.message).toBe('Usuario o Clave incorrectos');
  });

  // it('llama a findOneAndUpdate con el user y password correctos', async () => {
    
  //   await request(app)
  //     .get('/robiotics/usuarios/validar')
  //     .query({ user: 'luke', password: 'luk' });

  //   expect(mockFindOne).toHaveBeenCalledWith(
  //     { user: 'luke', password: 'luk' },
  //     expect.objectContaining({ token: expect.any(String) })
  //   );
  // });

  it('genera un token distinto en cada llamada', async () => {
   
    const [r1, r2] = await Promise.all([
      request(app).get('/robiotics/usuarios/validar').query({ user: 'mark', password: 'mar' }),
      request(app).get('/robiotics/usuarios/validar').query({ user: 'mark', password: 'mar' }),
    ]);

    expect(r1.body.token).not.toBe(r2.body.token);
  });

});
































// // tests/validar.test.js
// import request  from 'supertest';
// import app      from '../../app';  
// import usuarios from '../db/usuarios';

// // ── Mock del modelo usuarios ───────────────────────────────────────────────
// // Jest intercepta el require de usuarios
// // jest.mock('../db/usuarios', () => {
// //   default: { findOneAndUpdate: jest.fn() },
// // });

// // const mockFindOne = usuarios.findOneAndUpdate as jest.Mock;

// jest.mock('../db/usuarios', () => ({
//   __esModule: true,
//   default: {
//     findOneAndUpdate: jest.fn(),
//   },
// }));

// const mockFindOne = (usuarios as any).findOneAndUpdate as jest.Mock;


// // ── Tests ──────────────────────────────────────────────────────────────────
// describe('GET /robiotics/usuarios/validar', () => {   

//   beforeEach(() => {
//     jest.clearAllMocks();
//   });
// // usuario bien validado
//   it('devuelve data:true con token y profile cuando las credenciales son correctas', async () => {
//     const usuarioFalso = { user: 'luke', profile: 'admin' };
//     mockFindOne.mockResolvedValue(usuarioFalso);

//     const res = await request(app)
//       .get('/usuarios/validar')
//       .send({ user: 'luke', password: 'luk' });

//     expect(res.status).toBe(200);
//     expect(res.body.data).toBe(true);
//     expect(typeof res.body.token).toBe('string');
//     expect(res.body.token).toHaveLength(40);   // 20 bytes en hex = 40 chars
//     expect(res.body.profile).toBe('user');
//     expect(res.body.message).toBe('Usuario válido');
//   });


//   it('devuelve data:false cuando el usuario o clave son incorrectos', async () => {
//     mockFindOne.mockResolvedValue(null);

//     const res = await request(app)
//       .get('/usuarios/validar')
//       .send({ user: 'john', password: 'mar' });

//     expect(res.status).toBe(200);
//     expect(res.body.data).toBe(false);
//     expect(res.body.message).toBe('Usuario o Clave incorrectos');
//   });


//   it('llama a findOneAndUpdate con el user y password del body', async () => {
//     mockFindOne.mockResolvedValue({ user: 'juan@mail.com', profile: 'user' });

//     await request(app)
//       .post('/usuarios/validar')
//       .send({ user: 'luke', password: 'luk' });

//     expect(mockFindOne).toHaveBeenCalledWith(
//       { user: 'luke', password: 'luk' },
//       expect.objectContaining({ token: expect.any(String) })
//     );
//   });

//   it('genera un token distinto en cada llamada', async () => {
//     mockFindOne.mockResolvedValue({ user: 'x', profile: 'user' });

//     const [r1, r2] = await Promise.all([
//       request(app).get('/usuarios/validar').send({ user: 'luke', password: 'luk' }),
//       request(app).get('/usuarios/validar').send({ user: 'luke', password: 'luk' }),
//     ]);

//     expect(r1.body.token).not.toBe(r2.body.token);
//   });

// });