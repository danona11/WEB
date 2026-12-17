package controllers

import (
	"fmt"
	dto "my-project/dto/ProductsDto"
	"my-project/initializers"
	"my-project/utils"
	"net/http"
	"github.com/gin-gonic/gin"
)

func CreateProduct(ctx *gin.Context) {

	var productInfo dto.CreateProductRequest

	ctx.Bind(&productInfo)

	if !utils.IsValidDesign(productInfo.ProductDesign) {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid design - must be either: Home, Away, Third or Goalkeeper"})
		return
	}

	if !utils.IsValidYear(productInfo.ProductYear) {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Invalid year - must be between %d - %d", utils.GetMinYear(), utils.GetMaxYear())})
		return
	}

	result := initializers.DB_ptr.Create(&productInfo)
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to create products"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "successfully added product"})
}