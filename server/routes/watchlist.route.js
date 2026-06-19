import express from "express";
import { checkAuth } from "../middlewares/checkAuth.js";
import { AddWatchlist, deleteWatchlist, fetchWatchlist } from "../controllers/watchlist.controller.js";



const watchlistRouter = express.Router()


watchlistRouter.use(checkAuth)

watchlistRouter.post('/' , AddWatchlist)
watchlistRouter.delete('/', deleteWatchlist)
watchlistRouter.get('/', fetchWatchlist)



export default watchlistRouter