import  express  from "express";
import cors from "cors";
import "dotenv/config";
import { apikey } from "./serverClient";
const app = express();
app.use(cors({origin: "*"}));  //bad practice, after deployment, write onlyl frontend's url
app.use(express.json());
app.use(express.urlencoded({extended: true}));
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port} and this is api ${apikey}`);
});
