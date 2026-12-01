package dto

type GetProductsByFiltersRequest struct{

	ProductTeams	[]string 	`json:"ProductTeams"`
	ProductDesigns 	[]string 	`json:"ProductDesigns"`
	ProductMaxYear 	int			`json:"ProductMaxYear"`
	ProductMinYear 	int			`json:"ProductMinYear"`

}