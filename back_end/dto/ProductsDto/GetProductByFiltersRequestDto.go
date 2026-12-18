package dto

type GetProductsByFiltersRequest struct{

	ProductTeams	[]string 	`json:"ProductTeams"`
	ProductDesigns 	[]string 	`json:"ProductDesigns"`
	ProductMinYear 	int			`json:"ProductMinYear"`
	ProductMaxYear 	int			`json:"ProductMaxYear"`

}