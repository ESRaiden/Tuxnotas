export class Note {
  constructor(
    public id: string,
    public title: string,
    public content: string,
    public tags: string[],
    public createdAt: Date,       
    public updatedAt: Date,       
    public userId: string,        
    public teamId?: string | null, 
    public lastEditedBy?: string   
  ) {}
}