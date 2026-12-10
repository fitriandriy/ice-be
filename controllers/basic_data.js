const { sequelize } = require("../config/postgres")
const { Op, Sequelize } = require("sequelize");
const { suppliers, customers, products, cost_types, bank_accounts } = require("../db/models")

module.exports = {
  getCustomers : async (req, res) => {
    try {
      const data = await customers.findAll()
      res.status(200).json({
        status: true,
        data
      });
    } catch (error) {

      console.log(error);

      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  addCustomer : async (req, res) => {
    try {
      const { name, address, discount } = req.body

      const data = await customers.create({
        name,
        address,
        discount
      })

      res.status(200).json({
        status: true,
        message: "Customer added successfully",
        data
      })
    } catch (error) {
      console.log(error);
      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  deleteCustomer : async (req, res) => {
    try {
      const { id } = req.params

      const data = await customers.destroy({
        where: {
          id
        }
      })

      res.status(200).json({
        status: true,
        message: "Customer deleted successfully"
      })
    } catch (error) {
      console.log(error);
      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  editCustomer : async (req, res) => {
    try {
      const { id } = req.params
      const { name, address, discount } = req.body

      const data = await customers.update(
        {
          name,
          address,
          discount
        },
        {
          where: {
            id
          }
        }
      )

      res.status(200).json({
        status: true,
        message: "Customer updated successfully"
      })
    } catch (error) {
      console.log(error);
      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  getProducts : async (req, res) => {
    try {
      const data = await products.findAll({
        order: [["id", "ASC"]],
      });
      res.status(200).json({
        status: true,
        data
      });
    } catch (error) {

      console.log(error);

      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  editProduct : async (req, res) => {
    try {
      const { id } = req.params
      const { name, price, weight } = req.body
      const data = await products.update(
        {
          name,
          price,
          weight
        },
        {
          where: {
            id
          }
        }
      )

      res.status(200).json({
        status: true,
        message: "Product updated successfully"
      })
    } catch (error) {
      console.log(error);
      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  addProduct : async (req, res) => {
    try {
      const { name, price, weight } = req.body

      const data = await products.create({
        name,
        price,
        weight
      })

      res.status(200).json({
        status: true,
        message: "Product added successfully",
        data
      })
    } catch (error) {
      console.log(error);
      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  deleteProduct : async (req, res) => {
    try {
      const { id } = req.params
      const data = await products.destroy({
        where: {
          id
        }
      })
      res.status(200).json({
        status: true,
        message: "Product deleted successfully"
      })
    } catch (error) {
      console.log(error);
      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  getCostTypes : async (req, res) => {
    try {
      const resp = await cost_types.findAll()
      res.status(200).json({
        status: true,
        data : resp
      });
    } catch (error) {

      console.log(error);

      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  getBankAccounts : async (req, res) => {
    try {
      const resp = await bank_accounts.findAll()
      res.status(200).json({
        status: true,
        data: resp
      })
    } catch (error) {
      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  getDrivers : async (req, res) => {
    try {
      const resp = await sequelize.query(
        `SELECT id, name, police_number FROM drivers`,
        {
          type: Sequelize.QueryTypes.SELECT
        }
      )
      res.status(200).json({
        status: true,
        data: resp
      })
    } catch (error) {
      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  },

  recap : async (req, res) => {
    try {
      const { month } = req.params

      const sales_recap = await sequelize.query(`
        select sum(quantity * price) from sales join sales_items
        on sales.id = sales_items.transaction_id
        WHERE EXTRACT(MONTH FROM date) = ${month}`
      )
      const annual_sales_recap = await sequelize.query(`
        select sum(quantity * price) from sales join sales_items
        on sales.id = sales_items.transaction_id`
      )

      const costs_recap = await sequelize.query(`
        select sum (credit) from costs
        WHERE EXTRACT(MONTH FROM date) = ${month}
        AND description NOT ILIKE '%koreksi%'
        AND description NOT ILIKE '%pemindahan%'
        AND (cost_type_id <> 4 OR cost_type_id IS NULL)`
      )
      const annual_costs_recap = await sequelize.query(`
        select sum (credit) from costs
        WHERE description NOT ILIKE '%koreksi%'
        AND description NOT ILIKE '%pemindahan%'
        AND (cost_type_id <> 4 OR cost_type_id IS NULL)`
      )

      const laba = sales_recap[0][0].sum - costs_recap[0][0].sum
      const annual_profit = annual_sales_recap[0][0].sum - annual_costs_recap[0][0].sum

      const total_bag = await sequelize.query(`
        select sales_items.product_id, products.name, sum(quantity) as total
        from sales 
        join sales_items
        on sales.id = sales_items.transaction_id 
        join products
        on sales_items.product_id = products.id
        where EXTRACT(MONTH FROM date) = ${month}
        group by sales_items.product_id, products.name`
      )
      const annual_total_bag = await sequelize.query(`
        select sales_items.product_id, products.name, sum(quantity) as total
        from sales 
        join sales_items
        on sales.id = sales_items.transaction_id 
        join products
        on sales_items.product_id = products.id
        group by sales_items.product_id, products.name`
      )

      const driver_performance = await sequelize.query(`
        select drivers.id, drivers.name, sum(quantity * weight) as tonage, sum(quantity * sales_items.price) as rp from sales
        join drivers
        on sales.driver_id = drivers.id
        join sales_items
        on sales.id = sales_items.transaction_id
        join products
        on sales_items.product_id = products.id
        where EXTRACT(MONTH FROM date) = ${month}
        group by drivers.id, drivers.name
        order by tonage desc`
      )
      const annual_driver_performance = await sequelize.query(`
        select drivers.id, drivers.name, sum(quantity * weight) as tonage, sum(quantity * sales_items.price) as rp from sales
        join drivers
        on sales.driver_id = drivers.id
        join sales_items
        on sales.id = sales_items.transaction_id
        join products
        on sales_items.product_id = products.id
        group by drivers.id, drivers.name
        order by tonage desc`
      )

      const sales_projection = await sequelize.query(`
        select date, sum(quantity * weight) as tonage, sum(quantity * sales_items.price) as rp from sales_items
        join products
        on sales_items.product_id = products.id
        join sales
        on sales.id = sales_items.transaction_id
        where EXTRACT(MONTH FROM date) = ${month}
        group by date
        order by date asc`
      )
      const annual_sales_projection = await sequelize.query(`
        SELECT
        TO_CHAR(date, 'Month') AS month,
        SUM(quantity * weight) AS tonage,
        SUM(quantity * sales_items.price) AS rp
          FROM sales_items
          JOIN products
              ON sales_items.product_id = products.id
          JOIN sales
              ON sales.id = sales_items.transaction_id
          GROUP BY EXTRACT(MONTH FROM date), TO_CHAR(date, 'Month')
          ORDER BY EXTRACT(MONTH FROM date) ASC`
      )

      res.status(200).json({
        status: true,
        data: {
          sales: parseInt(sales_recap[0][0].sum),
          costs: parseInt(costs_recap[0][0].sum),
          profit: parseInt(laba),
          total_bag: total_bag[0],
          driver_performance: driver_performance[0],
          sales_projection: sales_projection[0]
        },
        yearly_report: {
          sales: parseInt(annual_sales_recap[0][0].sum),
          costs: parseInt(annual_costs_recap[0][0].sum),
          profit: parseInt(annual_profit),
          total_bag: annual_total_bag[0],
          driver_performance: annual_driver_performance[0],
          sales_projection: annual_sales_projection[0]
        }
      })
    } catch (error) {
      console.log(error);
      res.status(500).json({
        status: false,
        message: "Internal Server Error"
      });
    }
  }
}