const { sequelize } = require("../config/postgres")
const { Op, QueryTypes } = require("sequelize");
const { users } = require("../db/models");
const jwt = require("jsonwebtoken")
const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY

module.exports = {
  login: async (req, res) => {
    try {
      const { username, password } = req.body;

      if ( !username || !password ) {
        return res.status(404).json({
          status: false,
          message: "Email and password are required!",
          data: null
        })
      }

      const user = await users.findOne({
        where: {
          name: username
        }
      })

      if (!user) {
        return res.status(400).json({
          status: false, 
          message: "Username is not registered!",
          data: null
        })
      }

      if ( user.password !== password ) {
        return res.status(400).json({
          status: false,
          message: "Password is incorrect!",
          data: null
        })
      }

      const payload = {
        id: user.id,
        role: user.role,
      };

      const token = await jwt.sign(payload, JWT_SECRET_KEY);

      return res.status(200).json({
        status: true,
        message: "Login success!",
        data: {
          username: user.name,
          token: token,
        }
      });
    } catch (error) {
      console.log(error)
      res.status(500).json({
        status: false,
        message: "server error"
      })
    }
  }
}