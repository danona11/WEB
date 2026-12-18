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
func GetProductsByFilters(ctx *gin.Context) {
	var prodsList []models.Product
	var prodFilters dto.GetProductsByFiltersRequest
	if err := ctx.ShouldBindJSON(&prodFilters); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid filter request"})
		return
	}

	teamsFilters := prodFilters.ProductTeams
	designsFilters := prodFilters.ProductDesigns
	maxYearFilter := prodFilters.ProductMaxYear
	minYearFilter := prodFilters.ProductMinYear

	if len(teamsFilters) == 0 {
		teamsFilters = utils.GetValidTeams()
	} else {
		for _, team := range teamsFilters {
			if !utils.IsValidTeam(team) {
				ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid team - must be one of the valid teams"})
				return
			}
		}
	}

	if len(designsFilters) == 0 {
		designsFilters = utils.GetValidDesigns()
	} else {
		for _, design := range designsFilters {
			if !utils.IsValidDesign(design) {
				ctx.JSON(http.StatusBadRequest, gin.H{"error": "Invalid design - must be one of the valid designs"})
				return
			}
		}
	}

	if minYearFilter == 0 {
		minYearFilter = utils.GetMinYear()
	} else if !utils.IsValidYear(minYearFilter) {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Invalid min year - must be between %d - %d", utils.GetMinYear(), utils.GetMaxYear())})
		return
	}

	if maxYearFilter == 0 {
		maxYearFilter = utils.GetMaxYear()
	} else if !utils.IsValidYear(maxYearFilter) {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("Invalid max year - must be between %d - %d", utils.GetMinYear(), utils.GetMaxYear())})
		return
	}

	if minYearFilter > maxYearFilter {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "min year cannot be greater than max year"})
		return
	}

	kitsPerPage := viper.GetInt("pagination_per_page")
	pageString := ctx.Param("page")
	page, err := strconv.Atoi(pageString)
	if err != nil || page < 1 {
		page = 1
	}

	query := initializers.DB_ptr.Model(&models.Product{}).Where(
		"product_design IN ? AND product_team IN ? AND product_year >= ? AND product_year <= ?",
		designsFilters, teamsFilters, minYearFilter, maxYearFilter,
	)

	var totalProducts int64
	query.Count(&totalProducts)

	offset := (page - 1) * kitsPerPage
	result := query.Order("product_id asc").Limit(kitsPerPage).Offset(offset).Find(&prodsList)
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to fetch products in page " + pageString})
		return
	}

	maxPage := 1
	if totalProducts > 0 {
		maxPage = int((totalProducts + int64(kitsPerPage-1)) / int64(kitsPerPage))
	}

	response := []dto.GetProductsResponse{}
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

	ctx.JSON(http.StatusOK, gin.H{"Products": response, "MaxPage": maxPage, "ProductsPerPage": kitsPerPage})
}