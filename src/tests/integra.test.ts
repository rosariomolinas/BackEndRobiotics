import request from 'supertest';
import app from '../../app';
import dbMongo from '../../src/db/dbconnect';


// Inicia sesión y devuelve el token (las rutas protegidas lo exigen)
async function login(user: string, password: string): Promise<string> {
  const res = await request(app)
    .get('/robiotics/usuarios/validar')
    .query({ user, password });
  expect(res.body.data).toBe(true);
  return res.body.token;
}


describe('Creación de Paciente, Doctor e Intervención ', () => {

  let tokenUser = '';    // perfil "user": pacientes e intervenciones
  let tokenAdmin = '';   // perfil "admin": doctores y órganos

  beforeAll(async () => {
    await dbMongo();  // conectar antes de correr los tests
    tokenUser = await login('luke', 'luk');
    tokenAdmin = await login('admin', 'admin4321');
  });

  afterAll(async () => {
    const mongoose = await import('mongoose');
    await mongoose.default.disconnect();  // cerrar la conexión al terminar
  });

  var newPac = 0;
  it('crear un paciente nuevo', async () => {
    const res = await request(app)
      .post('/robiotics/pac/addnew')
      .set('Authorization', `Bearer ${tokenUser}`)
      .send({ "nombre" :  "Steve" , "apellido" :  "Rogers" , "edad" :  41 });  

    expect(res.status).toBe(200);
    expect(res.body.data[0].nombre).toBe("Steve");
    expect(res.body.data[0].apellido).toBe("Rogers");
    expect(res.body.message).toBe('Paciente nuevo');
    newPac = res.body.data[0].code;
  });

  var newDoc = 0;
  it('crear un doctor nuevo', async () => {
    const res = await request(app)
      .post('/robiotics/doctor/addnew')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ "nombre" :  "Victor" , "apellido" :  "Von Doom" , "matricula":  Date.now() % 1000000000 });     
    expect(res.status).toBe(200);
    expect(res.body.data[0].nombre).toBe("Victor");
    expect(res.body.data[0].apellido).toBe("Von Doom");
    expect(res.body.message).toBe('Médico nuevo');
    newDoc = res.body.data[0].code;
  });

  it('Nueva intervención con el paciente y el doctor creados', async () => {
    
    const res = await request(app)
      .post('/robiotics/interv/addnew')
      .set('Authorization', `Bearer ${tokenUser}`)
      .send({ "paciente" : newPac, "doctor" : newDoc, "fecint" : "12/05/2026", "costo" : 110, "tiempo" : 60,  "ruta" : [ { "organo" : 6 , "mtejido" : true, "msangre" : true,  "tomo3d" : false, "medica" : 0 }, { "organo" : 7 , "mtejido" : false, "msangre" : true, "tomo3d" : false, "medica" : 0 } ]  }); 

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Datos de la intervención guardados');
  });

  it('sin token no se puede crear un paciente (401)', async () => {
    const res = await request(app)
      .post('/robiotics/pac/addnew')
      .send({ "nombre" :  "Sin" , "apellido" :  "Sesion" , "edad" :  30 });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Debe iniciar sesión');
  });

  it('un usuario "user" no puede crear un doctor (403)', async () => {
    const res = await request(app)
      .post('/robiotics/doctor/addnew')
      .set('Authorization', `Bearer ${tokenUser}`)
      .send({ "nombre" :  "No" , "apellido" :  "Autorizado" , "matricula":  999 });

    expect(res.status).toBe(403);
    expect(res.body.message).toBe('No tiene permiso para realizar esta acción');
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