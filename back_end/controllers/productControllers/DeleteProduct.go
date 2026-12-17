package controllers

import (
	"my-project/initializers"
	models "my-project/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

func DeleteProduct(ctx *gin.Context) {
	//getting the products name off the URL:
	prodID := ctx.Param("id")

	result := initializers.DB_ptr.Delete(&models.Product{}, prodID)
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "couldnt find product , to delete"})
		return
	}

	ctx.JSON(200, gin.H{"message": "successfully deleted product"})
}