const express = require("express");
const app = express();
const mysql = require("mysql2/promise");
const cors = require("cors");
require('dotenv').config()

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});


// ================= GET DATA =================
app.get("/send", async (req, res) => {
  try {
    const [result] = await pool.query("CALL get_all_users()");
    res.send(result[0]);
  } catch (error) {
    console.log(error);
    res.status(500).send("Server error");
  }
});


// ================= SELLING =================
app.post('/selling', async (req, res) => {
  const today = new Date().toISOString().split("T")[0];
const fullproducts={
id:req.body.id,
 name:req.body.name,
 price:req.body.price,
 quantity:req.body.quantity,
 sellprice:req.body.sellprice,
 sellquantity:req.body.sellquantity,
  date: today


}
const jsonData = JSON.stringify(fullproducts);
console.log(jsonData)

  try {
    await pool.query(
      "CALL insert_selling_product(?)",
      [jsonData]
    );

    res.send("Data stored using procedure successfully");
  } catch (error) {
    console.log(error);
    res.status(500).send("Error storing data");
  }


  try {

    const myid = req.body.id;
    const sellquantity = Number(req.body.sellquantity);
let otherres;
  try {
      const [[[result]]] = await pool.query("CALL newdata(?)", [myid]);
      console.log('actual rsult',result)
       otherres=(result)
  } catch (error) {
    console.log(error)
    console.log('there is no id ')
  }
console.log("othersdata",otherres.data.quantity)

    const actualquant = Number(otherres.data.quantity);
    console.log('actual',actualquant)

    console.log("DB Quantity:", actualquant);
    console.log("Sell Quantity:", sellquantity);

    if (actualquant >= sellquantity) {
      let totalqunt=actualquant-sellquantity
         await pool.query('CALL newquan(?,?)',[myid,totalqunt])

         
      return res.send("successfully send");
    } else {
      return res.send("quantity should be less");
    }

  } catch (error) {
    console.log(error);
    return res.status(500).send("Server error");
  }

});


// ================= UPDATE =================
app.put("/update", async (req, res) => {

  try {

    const id = req.body.id;

    const data = {
      name: req.body.data.name,
      price: req.body.data.price,
      quantity: req.body.data.quantity,
    };

    const holedata = JSON.stringify(data);

    await pool.query("CALL update_mydata(?,?)", [id, holedata]);

    res.send("change success");

  } catch (error) {
    console.log(error);
    res.status(500).send("Update failed");
  }

});


// ================= SAVE JSON =================
app.post("/save-json", async (req, res) => {

  try {

    const jsonData = JSON.stringify(req.body.data);

    await pool.query("INSERT INTO secondtb (data) VALUES (?)", [jsonData]);

    res.send("JSON saved successfully");

  } catch (error) {
    console.log(error);
    res.status(500).send("Error saving data");
  }

});


// ================= SAVE =================
app.post("/save", async (req, res) => {

  try {

    const data = JSON.stringify(req.body);

    await pool.query("CALL insert_mydata(?)", [data]);

    res.send("Data saved successfully");

  } catch (error) {
    console.log(error);
    res.status(500).send("Insert failed");
  }

});


app.listen(process.env.PORT, () => {
  console.log("Server running on 4000");
});
