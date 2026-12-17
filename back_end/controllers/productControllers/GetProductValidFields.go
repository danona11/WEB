package controllers

import (
	"my-project/utils"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetProductValidFields(ctx *gin.Context) {

	ctx.JSON(http.StatusOK, gin.H{
		"ValidTeams":	utils.GetValidTeams(),
		"ValidDesigns":	utils.GetValidDesigns(),
		"ValidMaxYear": utils.GetMaxYear(),
		"ValidMinYear":	utils.GetMinYear(),
	})
}