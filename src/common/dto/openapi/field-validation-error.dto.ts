import { ApiProperty } from '@nestjs/swagger';
import { VALIDATION_FALLBACK_MESSAGE } from '../../constants/validation-messages.constant.js';
import { LocalizedMessageDto } from './localized-message.dto.js';

export class FieldValidationErrorDto {
  @ApiProperty({ example: 'name' })
  field!: string;

  @ApiProperty({
    description: 'The class-validator constraint key for this field.',
    example: 'isNotEmpty',
  })
  code!: string;

  @ApiProperty({
    type: LocalizedMessageDto,
    example: VALIDATION_FALLBACK_MESSAGE,
  })
  message!: LocalizedMessageDto;
}
