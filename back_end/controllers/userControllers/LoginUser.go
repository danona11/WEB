package controllers

import (
	"my-project/initializers"
	"my-project/models"
	"net/http"
	"os"
	"time"
	"my-project/dto/UsersDto"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
	"github.com/spf13/viper"
)

func PostLogin(ctx *gin.Context) {

	var login_input dto.LoginRequest

	err := ctx.Bind(&login_input) //will take the json from the front, and convert it to login_input type
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "input not valid, please try again"})
		return
	}

	var login_user models.User

	//select * from users where user_name = login_input.user_name , First - will stop searching when found 1
	found := initializers.DB_ptr.First(&login_user, "user_name = ?", login_input.UserName)
	if found.Error != nil {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "user name is not registered"})
		return
	}

	//will hash the inputed password with his salt, and compare to the same user's password from the DB:
	err = bcrypt.CompareHashAndPassword([]byte(login_user.Password), []byte(login_input.Password))
	if err != nil {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "password incorrect"})
		return
	}

	//login info valid - will genarate a token with the userID and exp:
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"subject": login_user.UserID,
		"exp":     time.Now().Add(time.Minute * 30).Unix(),
	})
	secret := os.Getenv("secret")

	// Sign in and get the complete encoded token as a string using the secret signature
	tokenString, err := token.SignedString([]byte(secret))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to create token"})
		return
	}

	//packs the token into a cookie - which the browser will attach to every request
	ctx.SetSameSite(http.SameSiteLaxMode)
	ctx.SetCookie( viper.GetString("token_name") , tokenString , viper.GetInt("token_max_age") , "/", "", false, true) //30 minutes, httponly - onlye the browser and the server can read

	var userResponse = dto.LoginResponse{
		UserName: login_user.UserName ,
		Permissions: login_user.Permissions, }

	//sends the cookie to the front, so the front can read it and store the user name and permissions
	ctx.JSON(http.StatusOK, gin.H{ "user": userResponse })
}