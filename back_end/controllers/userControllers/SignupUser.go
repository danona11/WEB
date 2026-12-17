package controllers

import (
	"my-project/initializers"
	"my-project/models"
	"net/http"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

func PostSignup(ctx *gin.Context) {

	var userDetails models.User

	err := ctx.Bind(&userDetails)
	if err != nil { //couldnt bind into userDetails
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "user details unaccesptable"})
		return
	}

	found := initializers.DB_ptr.First(&userDetails, "user_name = ?", userDetails.UserName)
	if found == nil{
		ctx.JSON(http.StatusConflict, gin.H{"error": "username already exists"})
		return
	}

	//bcrypt will hash the users passwords in the db: will generate a 22dig salt, and encrypt the password to a combined string of the both: (salt+hash)
	hash, err := bcrypt.GenerateFromPassword([]byte(userDetails.Password), 10) //10(cost)- how slow the hashing alg will be
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to hash the password"})
		return
	}

	newUser := models.User{
		UserName: userDetails.UserName,
		Email:    userDetails.Email,
		Password: string(hash),
		Permissions: false,
	}

	result := initializers.DB_ptr.Create(&newUser)

	if result.Error != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to register new user"})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"messge": "new user registerd and saved in tha database"})
}

