import mongoose, { Schema } from 'mongoose';

const resultSchema = new mongoose.Schema( {
    intervencion  : Schema.Types.ObjectId,
    fechareal     : Date,
    tiemporeal    : Number,
    ruta          : {type : Array, "default": []}
})

const resultados = mongoose.model ('resultados', resultSchema)

export default resultados