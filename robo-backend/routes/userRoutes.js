import express from 'express'
import User from '../models/usermodel.js'
import { createuser, finduser } from '../controllers/usercontroller.js'

const router = express.Router()



router.post('/createuser', createuser)
router.get('/finduser', finduser)





export default router

