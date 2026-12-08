import resultados from "../db/resultados";



const addnew =  (req, res) =>
    {

        console.log("Nueva resultado...", req.body  );
        resultados.create(req.body )

        res.status(200).json({ "data" : {},  "message": "Datos de resultado guardados" })
    }

const getid =  (req, res) =>
        {
           
            let  record = { ...req.query };
             console.log("Resultado por Id...", record._id);
            resultados.findOne({"intervencion" : record._id}).then((resultado) => 
                { 
                    if (resultado)
                                   {
                                    console.log(resultado);
                                    res.status(200).json({"data" : resultado })
                                   }
                                   else {
                                    console.log(resultado);
                                    res.status(200).json({"data" : resultado, "message": "No hay resultados" })
                                   }
                });
                
                
                
        } 

export {
    addnew, getid
    }