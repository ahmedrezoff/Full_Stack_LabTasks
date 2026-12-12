export const products = [
    {
        "id": 1,
        "name": "Mauser Pistol",
        "price": 600,
        "description": "Rapid discharge semi-automatic firearm with 10-shot stripper box clip.",
        "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAwudbkoYHcd22FfCNoglEVP9ayxa9Xj8KN69zMOM76myHe6CIv7vprloQtoluM0RLERkvYyGAXHAniefFuIZ0QyOK_Oi9xpoWaN1fvef-Cxui01NUdBBfMWQrIZljYKN_WohPy-mvqaNuDeVXWtjahPHikfmR75jTJwxrThDVVqBHwqqQwpnAup5KKKqtD0JU6fmcbc5ZXuU57AcYQmEaxogOkmbwUXnReDukMRCyw7XPyTYcFFTRe",
        "category": "Sporting goods"
    },
    {
        "id": 2,
        "name": "Elephant Rifle",
        "price": 580,
        "description": "Nitro express dual cold-forged ordnance steel barrels for massive stopping force.",
        "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuD_C5iFe2nxaIrSUCS9AVsCO7l5wQBNsPvzOCpkTBCMvh4gMD_F-YKOE6BUwNPUELSbUG0Dj8fZybg3obt73Pb3LH2Vl_BhfV4h3zcHpWI4KEOkX_Y0taSKupiLagJu_IRWPmDZghfeeZAbNlMfzjR1bBU69oHwnVF4nIllpOdzieYJZVjn0G6XsAMMT3FnF-BXYKxIPCqK8XDsC4jbOrvmVknLINMDbom5ldc68XVnHgaRh7fJ6V_W",
        "category": "Sporting goods"
    },
    {
        "id": 3,
        "name": "Semi-Auto Shotgun",
        "price": 540,
        "description": "Self-loading recoil repeating shotgun chambering heavy 12-gauge cartridges.",
        "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDKfQf8_5_UNthdREA1XLvJI-imUnvei0oDAVf-Wp447nMwhfx-5QinOt6_PnLs0b_TkVVd6QHoUSzpQej5jPAPP91IafB-g3Y7Nm1MXKBuk8_Q1ukbg989cFFjrVG3JJDjD82xILUrm2dZgNVUTsxOFDYpqmkB0ZaZUSBk-bYBm9O6SZljH7PhEtishtKc-aE1RwxlDbWlchc27EFafNEbLykauW8E6tbWUCboS9aX_1IEvpQmZi7B",
        "category": "Sporting goods"
    },
    {
        "id": 4,
        "name": "Advanced Camera",
        "price": 540,
        "description": "Portable folding hand camera with rapid rectilinear optics and leather bellows.",
        "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBWt3E9xAPfNYa7qJgeTn8ZCWzxxQJVlBEdiQDQbk7H5MD6xwkrxK1j0-24cBsHlAKOPw_xzZo3SJDvn-wkGlKGJDTqHQHGpdkvPjvyiU0km0jwtJioWWBCKT3aekW2Jb1nyvRPpd_Qjo8TjJMF--Py2gpj7JPhO0EH3bqH_2togxYdqtl6M5PQnCBTabe1zl3Ar3Fw-bZWLko0tOKQM27w2tUMO6Hx8j3e_kvoNuEZYUT917kd7F00",
        "category": "Equipment"
    },
    {
        "id": 5,
        "name": "LeMat Revolver",
        "price": 317,
        "description": "9-shot cylinder with secondary 20-gauge buckshot central barrel.",
        "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDMXK7A3l74zFhT8y99GDYij5J70RSwCO85Dat1S9cDZNCFl3G1NwcAutE0SXf-Uz-X11rGGC8hDpQLa48xSuUqFAZ9cj7XCJJ4V7JocTufLKnI-uvrD2jfrrklfz0NwUcpdvMYGPeD80ZXcR9bLHZHNuPahIC4fIUFLyDdqmHvQ6Xdl9pf6yOXHHlyQJyh8yqKKPJQi-3aDdx4gSY4LTO9nICSsoi5g2fc5VC6UZDJqs3oRA73iIUi",
        "category": "Sporting goods"
    },
    {
        "id": 6,
        "name": "Salizzo Bandolier",
        "price": 358.5,
        "description": "Hand-stitched harness leather holding over 120 rifle rounds securely.",
        "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuA3ED9xdvWyre5tfcCEbEcPYIYFth6hVIspbgHbpB6su9Pn0TcPB6ErwlbOEVtY_4l3FSjsnk7qoxfYTVZpYYLvu9Xe5t4333blzkriFJfDq_mM-z4Jt1m1OjqpqA3NlPl2wwuc3UIuiVVwFT7klXfbvDB8MeyUBzHKVo46Xc-WAdT3yTA5Ir18ilKN6Blil2avIiKXF6cNH7uhzarL3W9M22fub-5RTg1JpIXRgO8UbolAHKHNsZbO",
        "category": "Equipment"
    }
];

export function money(amount)
{
    return "$" + amount.toFixed(2);
}
