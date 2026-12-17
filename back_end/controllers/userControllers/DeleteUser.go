package controllers

import (
	"my-project/initializers"
	"my-project/models"
	"net/http"
	"github.com/gin-gonic/gin"
)

func DeleteUser(ctx *gin.Context) {
	//getting the user id off the URL:
	userID := ctx.Param("id")

	result := initializers.DB_ptr.Delete(&models.User{}, userID)
	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "couldnt find user to delete"})
		return
	}

	ctx.JSON(200, gin.H{"message": "successfully deleted user"})
}