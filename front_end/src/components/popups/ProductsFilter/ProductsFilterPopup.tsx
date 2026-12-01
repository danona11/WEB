import { FormEvent, useEffect, useState } from "react";
import { Button, Checkbox, Dialog,DialogActions,DialogContent, DialogTitle,FormControl,InputLabel,ListItemText,MenuItem,Select,TextField,} from "@mui/material";
import ProductFilters from "../../../interfaces/ProductFiltersInterface";
import { FetchGetProductFilters } from "./callProductFiltersAPI/FetchProductFilters";
import { useAppDispatch } from "../../../Redux/ReduxHooks";
import { openSnackBar } from "../../../Redux/ReduxPopupSlice";
import { getProductValidFields } from "../../../pages/products/ProductApiCalls";

interface FilterPopupProps {
    open: boolean
    onClose: () => void
    currentFilters: ProductFilters
    onSubmit: (newFilters: ProductFilters) => void
}

export default function FilterPopup( { open, onClose, currentFilters, onSubmit }: FilterPopupProps) {

    const [validTeams, setValidTeams] = useState<string[]>([]);
    const [validDesigns, setValidDesigns] = useState<string[]>([]);
    const [validMinYear, setValidMinYear] = useState<number>(2020);
    const [validMaxYear, setValidMaxYear] = useState<number>(2026);

    const [teams, setTeams] = useState<string[]>(currentFilters.ProductTeams)
    const [designs, setDesigns] = useState<string[]>(currentFilters.ProductDesigns)
    const [minYear, setMinYear] = useState<number>(currentFilters.ProductMinYear)
    const [maxYear, setMaxYear] = useState<number>(currentFilters.ProductMaxYear)

    const dispatch = useAppDispatch()

    useEffect(() => {   //fetch the filters when popup opens   
        if (!open) return

        //sync with the current filters when popup opens:
        setTeams( currentFilters.ProductTeams)
        setDesigns( currentFilters.ProductDesigns)
        setMinYear( currentFilters.ProductMinYear ? currentFilters.ProductMinYear : validMinYear)
        setMaxYear( currentFilters.ProductMaxYear ? currentFilters.ProductMaxYear : validMaxYear)

        const fetchValidFields = async () => {
            
            const data:any = await getProductValidFields()
            
            if (data === null) {
                dispatch( openSnackBar({    //open the snackbar alert - error
                    message: "failed to find products filters",
                    severity: "error" ,
                }))
                console.error("failed to fetch valid product filters")
                return
            }

            setValidTeams(data.ValidTeams || [])
            setValidDesigns(data.ValidDesigns || [])
            setValidMinYear(data.ValidMinYear)
            setValidMaxYear(data.ValidMaxYear)

        }

        fetchValidFields()
    }, [open])

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        onSubmit({
            ProductTeams: teams,
            ProductDesigns: designs,
            ProductMinYear: minYear ? Number(minYear) : 0,
            ProductMaxYear: maxYear ? Number(maxYear) : 0,
        })
        onClose()
    }

    const handleClear = () => {
        onSubmit({
            ProductTeams: [],
            ProductDesigns: [],
            ProductMinYear: 0,
            ProductMaxYear: 0,
        })
        onClose()
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle>filter products</DialogTitle>

            <form onSubmit={handleSubmit}>
                <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <FormControl fullWidth>
                        <InputLabel>teams</InputLabel>
                        <Select
                            multiple
                            value={teams}
                            label="teams"
                            onChange={(e) => {
                                const val = e.target.value;
                                setTeams(typeof val === "string" ? val.split(",") : val);
                            }}
                            renderValue={(selected) => selected.join(", ")}
                        >
                            {validTeams.map((team) => (
                                <MenuItem key={team} value={team}>
                                    <Checkbox checked={teams.includes(team)} />
                                    <ListItemText primary={team} />
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth>
                        <InputLabel>designs</InputLabel>
                        <Select
                            multiple
                            value={designs}
                            label="designs"
                            onChange={(e) => {
                                const val = e.target.value;
                                setDesigns(typeof val === "string" ? val.split(",") : val);
                            }}
                            renderValue={(selected) => selected.join(", ")}
                        >
                            {validDesigns.map((design) => (
                                <MenuItem key={design} value={design}>
                                    <Checkbox checked={designs.includes(design)} />
                                    <ListItemText primary={design} />
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <TextField
                        label={`min year (${validMinYear} - ${validMaxYear})`}
                        type="number"
                        value={minYear || ""}
                        onChange={(e) => setMinYear(Number(e.target.value))}
                        slotProps={{ htmlInput: { min: validMinYear, max: validMaxYear } }}
                        fullWidth
                    />

                    <TextField
                        label={`max year (${validMinYear} - ${validMaxYear})`}
                        type="number"
                        value={maxYear || ""}
                        onChange={(e) => setMaxYear(Number(e.target.value))}
                        slotProps={{ htmlInput: { min: validMinYear, max: validMaxYear } }}
                        fullWidth
                    />

                </DialogContent>

                <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 2 }}>
                    <Button onClick={handleClear} color="error">
                        clear filters
                    </Button>

                    <Button type="submit" variant="contained">
                        apply filters
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    )
}