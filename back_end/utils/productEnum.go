package utils

import (
	"github.com/spf13/viper"
)

func GetMaxYear() int {
	return viper.GetInt("max_kit_year")
}

func GetMinYear() int {
	return viper.GetInt("min_kit_year")
}

func GetValidDesigns() []string {
	return viper.GetStringSlice("kit_designs")
}

func GetValidTeams() []string {
	return viper.GetStringSlice("kit_teams")
}

func IsValidDesign(design string) bool {
	for _, des := range GetValidDesigns() {
		if des == design {
			return true
		}
	}
	return false
}

func IsValidTeam(team string) bool {
	for _, t := range GetValidTeams() {
		if t == team {
			return true
		}
	}
	return false
}

func IsValidYear(year int) bool {
	return year <= GetMaxYear() && year >= GetMinYear()
}