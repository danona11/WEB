package controllers

import (
	"my-project/models"
	"net/http"
	"github.com/gin-gonic/gin"
)

// validate the user is who he is, so that when a user does an important task, it is defiently him.
func ValidateUser(ctx *gin.Context) {
	// get the userData from the local memmory of the router
	userData, exists := ctx.Get("user")
	if exists != true {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "user dosn't have authintication"})
		return
	}

	//from gin user type to DB user type:
	user := userData.(models.User)

	ctx.JSON(http.StatusOK, gin.H{
		"UserName":    user.UserName,
		"Permissions": user.Permissions,
	})
}
