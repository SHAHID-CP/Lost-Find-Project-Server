require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app= express();
const port= process.env.PORT || 3000;
const admin = require("firebase-admin");

const serviceAccount = require("./firebase-admin-service-key.json");

app.use(cors());
app.use(express.json());



const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.bzpevoa.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
const client = new MongoClient(uri, {
    serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
}
});



admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});


const verifyFireBaseToken = async (req, res, next) => {
  const authHeader = req.headers?.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).send({ message: 'unauthorized access' })
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.decoded = decoded;
    next();
  }
  catch (error) {
    return res.status(401).send({ message: 'unauthorized access' })
  }
}






async function run() {
try {
    

    const database=client.db('itemDb');
    const addItemColection= database.collection('item');
    const recoveredColection= database.collection('recoveredItem');

    


    app.get('/item', async(req,res)=>{
            const cursor =addItemColection.find();
            const dbresult= await cursor.toArray();
            res.send(dbresult);
    })

    app.get('/item/:id',verifyFireBaseToken, async(req,res)=>{
            const id = req.params.id;
            const query = {_id: new ObjectId(id)};
            
            const dbresult= await addItemColection.findOne(query);
            res.send(dbresult);
    })


    app.get('/recover', verifyFireBaseToken, async (req, res) => {
          const email = req.query.email?.toLowerCase();

          if (!email) {
          return res.status(400).json({ error: "Email is required" });
          }

          if (email !== req.decoded.email?.toLowerCase()) {
          return res.status(403).json({ message: 'Forbidden access' });
          }

          const cursor = recoveredColection.find({
          "recoverContact.recoveredUseremail": email
          });

          const dbresult = await cursor.toArray();
          res.send(dbresult);
    });
    app.get('/myItem', verifyFireBaseToken, async (req, res) => {
          const email = req.query.email?.toLowerCase();

          if (!email) {
          return res.status(400).json({ error: "Email is required" });
          }

          if (email !== req.decoded.email?.toLowerCase()) {
          return res.status(403).json({ message: 'Forbidden access' });
          }

          const cursor = addItemColection.find({
          "contact.useremail": email
          });

          const dbresult = await cursor.toArray();
          res.send(dbresult);
    });
    
    app.post('/addItem',verifyFireBaseToken,async(req,res)=>{
        const newItem= req.body;

        const email= req.body?.contact?.useremail;
        if (email !== req.decoded.email) {
        return res.status(403).message({ message: 'forbidden access' })
        }


        const dbresult= await addItemColection.insertOne(newItem);
        res.send(dbresult);
    })
      
    app.post('/addRecover',verifyFireBaseToken,async(req,res)=>{
        const newItem= req.body;

        const email= req.body?.recoverContact?.recoveredUseremail;
        if (email !== req.decoded.email) {
        return res.status(403).message({ message: 'forbidden access' })
        }
        const dbresult= await recoveredColection.insertOne(newItem);
        res.send(dbresult);
    })

    

    app.patch('/item/:id', async (req,res) => {
            const id = req.params.id;
            const filter = {_id: new ObjectId(id)};
            const item= req.body;

            const option={ upsert: true}
            const updatedoc={
                $set : item
            }
            
            
            const dbresult= await addItemColection.updateOne(filter,updatedoc,option);
            res.send(dbresult);
        })
    app.put('/addupdate/:id', verifyFireBaseToken,async (req,res) => {
            const id = req.params.id;
            const filter = {_id: new ObjectId(id)};
            const item= req.body;
            const email= req.body?.contact?.useremail;
            if (email !== req.decoded.email) {
                return res.status(403).message({ message: 'forbidden access' })
            }

            const option={ upsert: true}
            const updatedoc={
                $set : item
            }
            
            
            const dbresult= await addItemColection.updateOne(filter,updatedoc,option);
            res.send(dbresult);
        })

    app.delete('/itemdel/:id',verifyFireBaseToken,async (req,res) => {
            const id = req.params.id;
            const query = {_id: new ObjectId(id)};

            const dbresult= await addItemColection.deleteOne(query);
            res.send(dbresult);
    })
    
    
    
    } finally {

    }
}
run().catch(console.dir);











app.get('/', (req,res)=>{
    res.send(" server theke ui te data jasse")
})

app.listen(port, ()=>{
    console.log(`server is run kore ${port}`);
})
















        