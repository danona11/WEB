package controllers

import (
	"my-project/initializers"
	"my-project/models"
	"net/http"
	"github.com/gin-gonic/gin"
	"strconv"
)

func SearchUserByID(ctx *gin.Context) {
	//getting the user id off the URL:
	id_str := ctx.Param("id")
	
	userID, err := strconv.ParseUint(id_str, 10, 64)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid user ID"})
		return
	}

	var user models.User
	//will show the first user that meets the search conditions:
	result := initializers.DB_ptr.Where("user_id = ?", userID).First(&user)
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to fetch users from the DB"})
		return
	}

	ctx.JSON(200, gin.H{"User": user})
}