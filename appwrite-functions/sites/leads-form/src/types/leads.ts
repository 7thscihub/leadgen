
export type Residence = "estate" | "apartment" | "own compound";

export type LeadData = {
    dateToCall: string;
    phoneNumber: string;
    name?: string;
    idNumber?: string;
    location?: string;
    package?: string;
    estateName?: string;
    apartmentName?: string;
    residence?: Residence;
    userID?: string;
};


export function addResidence(data: LeadData): LeadData {
    const residence: Residence = data.estateName
        ? "estate"
        : data.apartmentName
        ? "apartment"
        : "own compound";

    return {
        ...data,
        residence,
    };
}





