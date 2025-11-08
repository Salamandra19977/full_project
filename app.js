const express = require('express')
const multer = require('multer')
const path = require('path')
const db = require('./db')

const app = express()
const port = 3000

app.use(express.static("static"))
app.use("/uploads", express.static(path.join(__dirname, "uploads")))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.set("view engine", "ejs")
app.set("views", "views")

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/")
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname))
  }
})

const upload = multer({ storage: storage })

let products = []

app.get('/', (req, res) => {
  db.query("SELECT * FROM products", (err, rows) => {
    let products = rows
    products.forEach((product) => {
      product.image = JSON.parse(product.image)
    })

    res.render("index", { products })
  })

})

app.post("/add", upload.fields([{ name: "image" }]), (req, res) => {
  let data = req.body
  data.image = req.files.image.map((file) => file.filename)
  data.image = JSON.stringify(data.image)
  db.query("INSERT INTO products SET ?", data, (err) => {
    res.status(201)
    res.end()
  })
})

app.get("/post/:id", (req, res) => {
  const postId = req.params.id
  if (!products[postId]) {
    return res.status(404).render("notfound")
  }
  res.render("post", { product: products[postId] })
})

app.use((req, res, next) => {
  res.status(404)
  res.render('notfound')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
