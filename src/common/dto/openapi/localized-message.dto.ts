import { ApiProperty } from '@nestjs/swagger';

export class LocalizedMessageDto {
  @ApiProperty({
    description: 'English message.',
    example: 'Operation completed successfully',
  })
  en!: string;

  @ApiProperty({
    description: 'Arabic message.',
    example: 'تمت العملية بنجاح',
  })
  ar!: string;
}
