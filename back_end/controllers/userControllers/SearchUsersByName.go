package controllers

import (
	"my-project/initializers"
	"my-project/models"
	"net/http"
	"my-project/dto/UsersDto"
	"github.com/gin-gonic/gin"
	"github.com/spf13/viper"
	"strconv"
)

func SearchUsersByName(ctx *gin.Context) {
	//getting the products id off the URL:
	userName := ctx.Param("name")
	
	var usersPerPage int = viper.GetInt("pagination_per_page") //get the const number of kits per page from the config file
	
	pageString := ctx.Param("page") //take the page num from the url
	page, err := strconv.Atoi(pageString)
	if err != nil || page < 1 { //incase of an uknown page number - go to page 1
		page = 1
	}

	var usersList []models.User

	var totalUsers int64
	initializers.DB_ptr.Model(&models.Product{}).Where("user_name ILIKE ?", "%"+userName+"%").Count(&totalUsers) //total products in the DB
	
	
	offset := (page - 1) * usersPerPage                                                                       //the first prod in the page
	result := initializers.DB_ptr.Where("user_name ILIKE ?", "%"+userName+"%").Order("user_id asc").Limit(usersPerPage).Offset(offset).Find(&usersList) //limit of kitsPerPage constant prods per page - pagingtation
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to fetch products in page " + pageString})
		return
	}

	maxPage := 1
	if totalUsers > 0 {
		maxPage = int((totalUsers + int64(usersPerPage-1)) / int64(usersPerPage)) //calculate the max page number - if there are 13 products and 6 per page, maxPage = 3
	}
	
	var response []dto.GetUsersResponse
	for _, userIndex := range usersList {

		user := dto.GetUsersResponse{

			UserID: userIndex.UserID, 
			UserName: userIndex.UserName,
			Email: userIndex.Email,
			Permissions: userIndex.Permissions,
			CreatedAt: userIndex.CreatedAt,
		}
		response = append(response, user)
	}

	ctx.JSON(200, gin.H{"Users": response, "MaxPage": maxPage, "usersPerPage": usersPerPage})
}