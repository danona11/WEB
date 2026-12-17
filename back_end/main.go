package main

import (
	"my-project/initializers"
	"my-project/middleware"
	productsControllers "my-project/controllers/productControllers"
	usersControllers "my-project/controllers/userControllers"
	receiptsControllers "my-project/controllers/receiptControllers"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)
func init() {
	initializers.InitConfig()
	initializers.LoadEnvVars()
	initializers.ConnectToDB()
	initializers.Migrate()
}

func main() {

	router := gin.Default()
	router.SetTrustedProxies(nil)

	//CORS:
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173" ,"http://localhost:5174"}, 
		AllowMethods:     []string{"POST", "GET", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

//publicRoutes - no need for authentication, so no need for the requireAuth middleware:
	publicRoutes := router.Group("/")
	publicRoutes.POST("/signup", usersControllers.PostSignup)
	publicRoutes.POST("/login", usersControllers.PostLogin)


//PROTECTEDROUTES - will activate requireAuth for all authorized requests
	protectedRoutes := router.Group("/")
	protectedRoutes.Use(middleware.RequireAuth)
	protectedRoutes.GET("/validate", usersControllers.ValidateUser)

	//user controllers:
	protectedRoutes.POST("/logout", usersControllers.LogoutUser)
	protectedRoutes.GET("/getUsers/page/:page", usersControllers.GetUsers)
	protectedRoutes.DELETE("/deleteUser/:id", usersControllers.DeleteUser)
	protectedRoutes.GET("/searchUserById/:id", usersControllers.SearchUserByID)
	protectedRoutes.GET("/searchUsersByName/:name/page/:page", usersControllers.SearchUsersByName)

	//products controllers:
	protectedRoutes.POST("/addProduct", productsControllers.CreateProduct)
	protectedRoutes.PUT("/updateProduct/:id", productsControllers.UpdateProduct)
	protectedRoutes.DELETE("/deleteProduct/:id", productsControllers.DeleteProduct)
	protectedRoutes.GET("/searchProductById/:id", productsControllers.SearchProductByID)
	protectedRoutes.GET("/searchProductsByName/:name/page/:page", productsControllers.SearchProductsByName)
	protectedRoutes.GET("/getProductValidFields", productsControllers.GetProductValidFields)
	protectedRoutes.POST("/getProductsByFilters/page/:page", productsControllers.GetProductsByFilters)


	//receipts controllers:
	protectedRoutes.POST("/checkOutCart", receiptsControllers.CreateReceipt)
	protectedRoutes.GET("/userReceipts", receiptsControllers.GetUsersReceipts)

	//start the app:
	router.Run("localhost:8080")
}