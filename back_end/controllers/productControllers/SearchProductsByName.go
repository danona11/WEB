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


// getting products by the name:
func SearchProductsByName(ctx *gin.Context) {
	//getting the products id off the URL:
	prodName := ctx.Param("name")
	
	var kitsPerPage int = viper.GetInt("pagination_per_page") //get the const number of kits per page from the config file
	
	pageString := ctx.Param("page") //take the page num from the url
	page, err := strconv.Atoi(pageString)
	if err != nil || page < 1 { //incase of an uknown page number - go to page 1
		page = 1
	}

	var prodsList []models.Product

	var totalProducts int64
	initializers.DB_ptr.Model(&models.Product{}).Where("product_name ILIKE ?", "%"+prodName+"%").Count(&totalProducts) //total products in the DB
	
	
	offset := (page - 1) * kitsPerPage                                                                       //the first prod in the page
	result := initializers.DB_ptr.Where("product_name ILIKE ?", "%"+prodName+"%").Order("product_id asc").Limit(kitsPerPage).Offset(offset).Find(&prodsList) //limit of kitsPerPage constant prods per page - pagingtation
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to fetch products in page " + pageString})
		return
	}

	maxPage := 1
	if totalProducts > 0 {
		maxPage = int((totalProducts + int64(kitsPerPage-1)) / int64(kitsPerPage)) //calculate the max page number - if there are 13 products and 6 per page, maxPage = 3
	}
	
	productsPaginationResponse := dto.GetProductsPaginationResponse{
		Products: []dto.GetProductsResponse{},
	}
	for _, product := range prodsList {

		prod := dto.GetProductsResponse{
			ProductID:       product.ProductID,
			ProductTeam:     product.ProductTeam,
			ProductDesign:   product.ProductDesign,
			ProductYear:     product.ProductYear,
			ProductName:     product.ProductName,
			ProductStock:    product.ProductStock,
			ProductPrice:    product.ProductPrice,
			ProductPhotoURL: product.ProductPhotoURL,
		}

		if prod.ProductPhotoURL == "" {
			prod.ProductPhotoURL = viper.GetString("default_kit_image")
		}

		productsPaginationResponse.Products = append(productsPaginationResponse.Products, prod)
	}

	productsPaginationResponse.MaxPage = maxPage
	productsPaginationResponse.ProductsPerPage = kitsPerPage

	ctx.JSON(http.StatusOK, productsPaginationResponse)
}