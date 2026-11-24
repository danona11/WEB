package main

import (
	"my-project/controllers"
	"my-project/initializers"
	"my-project/middleware"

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
	publicRoutes.POST("/signup", controllers.PostSignup)
	publicRoutes.POST("/login", controllers.PostLogin)


//PROTECTEDROUTES - will activate requireAuth for all authorized requests
	protectedRoutes := router.Group("/")
	protectedRoutes.Use(middleware.RequireAuth)
	protectedRoutes.GET("/validate", controllers.Validate)

	//user controllers:
	protectedRoutes.POST("/logout", controllers.Logout)
	protectedRoutes.GET("/users/page/:page", controllers.GetUsers)
	protectedRoutes.DELETE("/deleteUser/:id", controllers.DeleteUser)
	protectedRoutes.GET("/searchUserById/:id", controllers.SearchUserByID)
	protectedRoutes.GET("/searchUsersByName/:name", controllers.SearchUsersByName)

	//products controllers:
	protectedRoutes.POST("/addProduct", controllers.CreateProduct)
	protectedRoutes.PUT("/updateProduct/:id", controllers.UpdateProduct)
	protectedRoutes.DELETE("/deleteProduct/:id", controllers.DeleteProduct)
	protectedRoutes.GET("/products", controllers.GetProductsPagination)
	protectedRoutes.GET("/products/page/:page", controllers.GetProductsPagination)
	protectedRoutes.GET("/searchProductById/:id", controllers.SearchProductByID)
	protectedRoutes.GET("/searchProductsByName/:name/page/:page", controllers.SearchProductByName)
	protectedRoutes.GET("/getProductsCategories", controllers.GetProductValidFields)

	//receipts controllers:
	protectedRoutes.POST("/checkOutCart", controllers.CreateReceipt)
	protectedRoutes.GET("/userReceipts", controllers.GetUsersReceipts)

	//start the app:
	router.Run("localhost:8080")
}