import express from "express";
import cors from "cors";
import dotenv from "dotenv";
 dotenv.config();

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/", (req, res) => {
    res.json({"code": 200, "message": "server is running!"});
});

const PORT = process.env.PORT || 8002;

app.listen(PORT, () => {
    console.log(`Server is running on port 8002`);
});