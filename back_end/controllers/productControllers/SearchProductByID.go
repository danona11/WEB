package controllers

import (
	dto "my-project/dto/ProductsDto"
	"my-project/initializers"
	models "my-project/models"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/spf13/viper"
)

// getting product by the id:
func SearchProductByID(ctx *gin.Context) {
	//getting the products id off the URL:
	id_str := ctx.Param("id")
	
	prod_id, err := strconv.ParseUint(id_str, 10, 64)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid product ID"})
		return
	}

	var prod models.Product
	//will show the first product that meets the search conditions:
	result := initializers.DB_ptr.Where("product_id = ?", prod_id).First(&prod)
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to fetch products"})
		return
	}

	response := dto.GetProductsResponse{
		ProductID:       prod.ProductID,
		ProductTeam:     prod.ProductTeam,
		ProductDesign:   prod.ProductDesign,
		ProductYear:     prod.ProductYear,
		ProductName:     prod.ProductName,
		ProductStock:    prod.ProductStock,
		ProductPrice:    prod.ProductPrice,
		ProductPhotoURL: prod.ProductPhotoURL,
	}

	if response.ProductPhotoURL == "" {
		response.ProductPhotoURL = viper.GetString("default_kit_image")
	}

	ctx.JSON(http.StatusOK, gin.H{"Product": response})
}