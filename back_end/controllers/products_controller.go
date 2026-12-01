package controllers

import (
	"fmt"
	dto "my-project/dto/ProductsDto"
	"my-project/initializers"
	models "my-project/models"
	"my-project/utils"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/spf13/viper"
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

func GetProductsPagination(ctx *gin.Context) {

	var prodsList []models.Product
	var kitsPerPage int = viper.GetInt("pagination_per_page") //get the const number of kits per page from the config file

	pageString := ctx.Param("page") //take the page num from the url
	page, err := strconv.Atoi(pageString)
	if err != nil || page < 1 { //incase of an uknown page number - go to page 1
		page = 1
	}

	var totalProducts int64
	initializers.DB_ptr.Model(&models.Product{}).Count(&totalProducts) //total products in the DB

	offset := (page - 1) * kitsPerPage                                                                       //the first prod in the page
	result := initializers.DB_ptr.Order("product_id asc").Limit(kitsPerPage).Offset(offset).Find(&prodsList) //limit of kitsPerPage constant prods per page - pagingtation
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to fetch products in page " + pageString})
		return
	}

	maxPage := 1
	if totalProducts > 0 {
		maxPage = int((totalProducts + int64(kitsPerPage-1)) / int64(kitsPerPage)) //calculate the max page number - if there are 13 products and 5 per page, maxPage = 3
	}

	var response []dto.GetProductsResponse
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

		response = append(response, prod)
	}

	ctx.JSON(200, gin.H{"Products": response, "MaxPage": maxPage, "ProductsPerPage": kitsPerPage})
}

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

	if prod.ProductPhotoURL == "" {
		prod.ProductPhotoURL = viper.GetString("default_kit_image")
	}


	ctx.JSON(200, gin.H{"Product": response})
}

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
	
	var response []dto.GetProductsResponse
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

		response = append(response, prod)
	}

	ctx.JSON(200, gin.H{"Products": response, "MaxPage": maxPage, "ProductsPerPage": kitsPerPage})
}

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

	ctx.JSON(200, gin.H{"product": old_prod})
}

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

func GetProductValidFields(ctx *gin.Context) {

	ctx.JSON(http.StatusOK, gin.H{
		"ValidTeams":	utils.GetValidTeams(),
		"ValidDesigns":	utils.GetValidDesigns(),
		"ValidMaxYear": utils.GetMaxYear(),
		"ValidMinYear":	utils.GetMinYear(),
	})
}

func GetProductsByFilters(ctx *gin.Context){

	var prodsList []models.Product
	var prodFilters dto.GetProductsByFiltersRequest	//the filterd fields
	ctx.Bind(&prodFilters)

	teamsFilters := prodFilters.ProductTeams
	designsFilters := prodFilters.ProductDesigns
	maxYearFilter := prodFilters.ProductMaxYear
	minYearFilter := prodFilters.ProductMinYear

	consoleLog := fmt.Sprintf("teamsFilters: %v, designsFilters: %v, maxYearFilter: %d, minYearFilter: %d", teamsFilters, designsFilters, maxYearFilter, minYearFilter)
	fmt.Println(consoleLog , "filters:", prodFilters )

	if len(teamsFilters) == 0 {	//if no filter for this field = utils.ValidTeams
		teamsFilters = utils.GetValidTeams()
	
	}else{	//so does have a filter for this field - check if the filter is valid
		
		for _, team := range teamsFilters {
			if !utils.IsValidTeam(team) {
				ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid team - must be one of the valid teams"})
				return
			}

		}
	}

	if len(designsFilters) == 0 {
		designsFilters = utils.GetValidDesigns()
	
	}else{
		for _, design := range designsFilters {
			if !utils.IsValidDesign(design) {
				ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid design - must be one of the valid designs"})
				return
			}
		}
	}
	
	if minYearFilter == 0 {
		minYearFilter = utils.GetMinYear()
	
	}else if !utils.IsValidYear(minYearFilter) {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Invalid min year - must be between %d - %d", utils.GetMinYear(), utils.GetMaxYear())})
		return
	}

	if maxYearFilter == 0 {
		maxYearFilter = utils.GetMaxYear()
	
	}else if !utils.IsValidYear(maxYearFilter) {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Invalid max year - must be between %d - %d", utils.GetMinYear(), utils.GetMaxYear() )})
		return
	}

	var kitsPerPage int = viper.GetInt("pagination_per_page")

	pageString := ctx.Param("page") //take the page num from the url
	page, err := strconv.Atoi(pageString)
	if err != nil || page < 1 { //incase of an uknown page number - go to page 1
		page = 1
	}

	var totalProducts int64
	initializers.DB_ptr.Model(&models.Product{}).Where("product_design IN ? AND product_team IN ? AND product_year >= ? AND product_year <= ?" , designsFilters, teamsFilters, minYearFilter, maxYearFilter).Count(&totalProducts) //total products in the DB

	offset := (page - 1) * kitsPerPage                                                                       //the first prod in the page
	result := initializers.DB_ptr.Order("product_id asc").Limit(kitsPerPage).Offset(offset).Where("product_design IN ? AND product_team IN ? AND product_year >= ? AND product_year <= ?" , designsFilters, teamsFilters, minYearFilter, maxYearFilter).Find(&prodsList) //limit of kitsPerPage constant prods per page - pagingtation
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to fetch products in page " + pageString})
		return
	}

	maxPage := 1
	if totalProducts > 0 {
		maxPage = int((totalProducts + int64(kitsPerPage-1)) / int64(kitsPerPage)) //calculate the max page number - if there are 13 products and 5 per page, maxPage = 3
	}

	var response []dto.GetProductsResponse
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

		response = append(response, prod)
	}

	ctx.JSON(200, gin.H{"Products": response, "MaxPage": maxPage, "ProductsPerPage": kitsPerPage})
}