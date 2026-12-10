const express = require("express")
const router = express.Router()
const sales = require("../controllers/basic_data.js")

router.get("/customers", sales.getCustomers)
router.get("/products", sales.getProducts)
router.get("/cost_types", sales.getCostTypes)
router.get("/bank_accounts", sales.getBankAccounts)
router.get("/drivers", sales.getDrivers)
router.put("/customers/:id", sales.editCustomer)
router.post("/customers", sales.addCustomer)
router.delete("/customers/:id", sales.deleteCustomer)
router.put("/products/:id", sales.editProduct)
router.post("/products", sales.addProduct)
router.delete("/products/:id", sales.deleteProduct)
router.get("/recap/:month", sales.recap)

module.exports = router