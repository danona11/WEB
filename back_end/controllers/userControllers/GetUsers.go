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

func GetUsers(ctx *gin.Context){ //gin.context = all the info about the request

	var users_list []models.User
	var usersPerPage int = viper.GetInt("pagination_per_page") //get the const number of kits per page from the config file

	pageString := ctx.Param("page") //take the page from the url
	page, err := strconv.Atoi(pageString)
	if err != nil || page < 1 {		//incase of an uknown page number - go to page 1
        page = 1
    }
		
	var totalUsers int64
	initializers.DB_ptr.Model(&models.User{}).Count(&totalUsers)	//total useructs in the DB
	
	offset := (page - 1) * usersPerPage	//the first user in the page

	result := initializers.DB_ptr.Order("user_id asc").Limit(usersPerPage).Offset(offset).Find(&users_list) //limit of kitsPerPage constant users per page - pagingtation
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to fetch users in page" + pageString })
		return
	}

	maxPage := 1
    if totalUsers > 0 {
        maxPage = int( (totalUsers + int64(usersPerPage - 1) ) /int64(usersPerPage) )//calculate the max page number - if there are 13 useructs and 5 per page, maxPage = 3
	}
	
	var response []dto.GetUsersResponse
	for _, user := range users_list {
		
		userRes := dto.GetUsersResponse{
			UserID: 		user.UserID,
			UserName:		user.UserName,
			Email:			user.Email,
			Permissions:	user.Permissions,
			CreatedAt:		user.CreatedAt,
		}

		response = append(response, userRes)
	}

	//will return the users_list in json form:
	ctx.JSON(http.StatusOK, gin.H{ "Users":response , "MaxPage": maxPage , "UsersPerPage": usersPerPage })

}