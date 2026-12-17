package controllers

import (
	"net/http"
	"github.com/gin-gonic/gin"
)

func LogoutUser(ctx *gin.Context) {

	// 		cookie: ( name , value , maxAge , path , domain , secure , http-only )
	ctx.SetCookie( "Authorization" , "" , -1 , "/" , "localhost" , false , true)//the cookie has max age of -1 so the browser will automaticly delete it.
	ctx.JSON(http.StatusOK, gin.H{"msg":"user logged out and cookie deleted"} )

}