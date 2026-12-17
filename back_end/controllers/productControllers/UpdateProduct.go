package controllers

import (
	"fmt"
	"my-project/initializers"
	models "my-project/models"
	"my-project/utils"
	"net/http"
	"github.com/gin-gonic/gin"
)

func UpdateProduct(ctx *gin.Context) {
	//getting the products id off the URL:
	prod_id := ctx.Param("id") //the product to update

	var upd_prod models.Product //the updated fields
	ctx.Bind(&upd_prod)

	if !utils.IsValidDesign(upd_prod.ProductDesign) {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid design. Must be Home, Away, Third or Goalkeeper"})
		return
	}

	if !utils.IsValidYear(upd_prod.ProductYear) {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Invalid year - must be between %d - %d", utils.GetMinYear(), utils.GetMaxYear())})
		return
	}

	var old_prod models.Product

	//select product from where id = prod_id:
	result := initializers.DB_ptr.First(&old_prod, prod_id)
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "couldnt find product"})
		return
	}

	initializers.DB_ptr.Model(&old_prod).
		Updates(models.Product{
			ProductTeam:   upd_prod.ProductTeam,
			ProductDesign: upd_prod.ProductDesign,
			ProductYear:   upd_prod.ProductYear,
			ProductName:   upd_prod.ProductName,
			ProductStock:  upd_prod.ProductStock,
			ProductPrice:  upd_prod.ProductPrice,
		})

	ctx.JSON(200, gin.H{"product": old_prod , "new_product": upd_prod, "message": "successfully updated product"})
}
