package controllers

import (
	"my-project/initializers"
	"my-project/models"
	"net/http"
	"github.com/gin-gonic/gin"
)

func UpdateUser(ctx *gin.Context) {
	//getting the user id off the URL:
	user_id := ctx.Param("id")

	var upd_user models.User	//the updated fields
	ctx.Bind(&upd_user)
	
	var old_user models.User

	//select user from where id = user_id:
	result := initializers.DB_ptr.First(&old_user, user_id)
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "couldnt find user"})
		return
	}

	initializers.DB_ptr.Model(&old_user).Updates(models.User{
			
		UserName:		upd_user.UserName,
		Email:			upd_user.Email,
		Permissions:	upd_user.Permissions,
	})

	ctx.JSON(200, gin.H{"Update": old_user})
}