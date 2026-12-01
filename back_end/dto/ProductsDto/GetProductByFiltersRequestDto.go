package dto

type GetProductsByFiltersRequest struct{

	ProductTeams	[]string 	`json:"ProductTeam"`
	ProductDesigns 	[]string 	`json:"ProductDesign"`
	ProductMaxYear 	int		`json:"ProductMaxYear"`
	ProductMinYear 	int		`json:"ProductMinYear"`

}