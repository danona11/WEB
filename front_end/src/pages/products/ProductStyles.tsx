import { SxProps, Theme } from "@mui/material"
import { OutOfStockColor } from "./ProductConstants"
import { ProductCardStyle } from "../../globalStyles/CardStyle";

export const pageBoxSx:SxProps<Theme> = { flex:'center' , marginTop: '30px' }

export const cardImageSx:SxProps<Theme> = { height:300, objectFit:"contain" };

export const loadingTextSx:SxProps<Theme> = { width: "100%", textAlign: "center", mt: 4 }

export const checkoutBoxSx:SxProps<Theme> = { mt: 3, textAlign: "center" }

export const cardSx = (outOfStock:boolean):SxProps<Theme> => ({ ...ProductCardStyle, backgroundColor: outOfStock ? OutOfStockColor : "white", opacity: outOfStock ? 0.7 : 1 })

export const centeredTextSx = (struck:boolean):SxProps<Theme> => ({ textAlign: "center", textDecoration: struck ? "line-through" : "none" })

export const amountBoxSx:SxProps<Theme> = { display:"flex",	flexDirection:"row", justifyContent:"flex-end",	alignItems:"center" }

export const amountIndicatorSx:SxProps<Theme> = {textAlign:'center'}

export const paginationBoxSx:SxProps<Theme> ={ display:'flex' , justifyContent: 'center', mt: 4, mb: 4}