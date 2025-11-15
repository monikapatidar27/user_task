const dotenv = require("dotenv");
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const db = require("./config/db");

const app = express();
dotenv.config();
app.use(cors());
app.use(bodyParser.json);

db.query("SELECT 1")
.then(()=>{
    console.log("Connected")
}).catch((err)=>{
    console.log("Not connected",err);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>
    console.log("server start")
)